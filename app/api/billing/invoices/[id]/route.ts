import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { generatePrintableInvoiceHtml } from "@/lib/enterpriseInvoicing";

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!id || typeof id !== "string" || id.length > 128) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const inv = await db.invoiceRequest.findUnique({
      where: { id },
    });

    // BOLA: invoices are only visible to members of the owning organization
    if (!inv || inv.organizationId !== session.user.organizationId) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format");

    const dueDate = new Date(inv.createdAt);
    dueDate.setDate(dueDate.getDate() + (inv.paymentTerms === "NET_60" ? 60 : 30));

    const invoiceData = {
      invoiceNumber: `INV-${inv.id.slice(-6).toUpperCase()}`,
      issueDate: inv.createdAt.toISOString().slice(0, 10),
      dueDate: dueDate.toISOString().slice(0, 10),
      companyName: inv.companyName,
      billingContactName: inv.billingContactName,
      billingEmail: inv.billingEmail,
      purchaseOrderNumber: inv.purchaseOrderNumber || "PO-PENDING",
      taxIdOrGst: inv.taxIdOrGst || "N/A",
      plan: inv.plan.toUpperCase(),
      amountUsd: inv.amountUsd,
      paymentTerms: inv.paymentTerms,
      status: inv.status as "INVOICED" | "PAID" | "OVERDUE",
      wireRemittanceInstructions: {
        beneficiaryName: "ForgeFlow Systems Inc. (Enterprise Billing)",
        bankName: "Silicon Valley Bank / First Republic",
        routingNumberAch: "121000358",
        swiftCode: "SVBKUS6S",
        accountNumber: "3892019482",
        reference: `${inv.purchaseOrderNumber || inv.id.slice(-6)}`,
      },
    };

    if (format === "html") {
      // Escape user-supplied invoice fields before HTML rendering (stored XSS)
      const html = generatePrintableInvoiceHtml({
        ...invoiceData,
        companyName: escapeHtml(invoiceData.companyName),
        billingContactName: escapeHtml(invoiceData.billingContactName),
        billingEmail: escapeHtml(invoiceData.billingEmail),
        purchaseOrderNumber: escapeHtml(invoiceData.purchaseOrderNumber),
        taxIdOrGst: escapeHtml(invoiceData.taxIdOrGst),
        plan: escapeHtml(invoiceData.plan),
        paymentTerms: escapeHtml(invoiceData.paymentTerms),
        wireRemittanceInstructions: {
          ...invoiceData.wireRemittanceInstructions,
          reference: escapeHtml(invoiceData.wireRemittanceInstructions.reference),
        },
      });
      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    return NextResponse.json({ success: true, invoice: invoiceData });
  } catch (err: unknown) {
    console.error("[Invoice API Error]:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
