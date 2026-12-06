import { NextRequest, NextResponse } from "next/server";
import { getSession, canManageBilling } from "@/lib/auth";
import { isValidEmail } from "@/lib/validation";
import { db } from "@/lib/db";
import { createEnterpriseInvoiceRequest } from "@/lib/enterpriseInvoicing";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const invoices = await db.invoiceRequest.findMany({
      where: { organizationId: orgId },
    });

    return NextResponse.json({
      success: true,
      count: invoices.length,
      invoices: invoices.map((inv) => ({
        id: inv.id,
        companyName: inv.companyName,
        billingContactName: inv.billingContactName,
        billingEmail: inv.billingEmail,
        purchaseOrderNumber: inv.purchaseOrderNumber,
        taxIdOrGst: inv.taxIdOrGst,
        plan: inv.plan,
        amountUsd: inv.amountUsd,
        paymentTerms: inv.paymentTerms,
        status: inv.status,
        invoicePdfUrl: `/api/billing/invoices/${inv.id}`,
        createdAt: inv.createdAt,
      })),
    });
  } catch (err: unknown) {
    console.error("[API Error] app/api/billing/enterprise-invoice/route.ts:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canManageBilling(session.user)) {
      return NextResponse.json({ error: "Only Owners and Admins can request invoices." }, { status: 403 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const body = await req.json().catch(() => ({}));

    const { companyName, billingContactName, billingEmail, purchaseOrderNumber, taxIdOrGst, plan, amountUsd, paymentTerms } = body;

    if (!companyName || !billingEmail || typeof companyName !== "string" || typeof billingEmail !== "string") {
      return NextResponse.json({ error: "Company name and billing email are required." }, { status: 400 });
    }
    const optStr = (v: unknown, max: number) => v === undefined || v === null || v === "" || (typeof v === "string" && v.length <= max);
    if (
      companyName.length > 200 ||
      !isValidEmail(billingEmail) ||
      !optStr(billingContactName, 200) ||
      !optStr(purchaseOrderNumber, 100) ||
      !optStr(taxIdOrGst, 100) ||
      !optStr(plan, 32) ||
      (paymentTerms !== undefined && paymentTerms !== null && paymentTerms !== "" && paymentTerms !== "NET_30" && paymentTerms !== "NET_60") ||
      (amountUsd !== undefined && amountUsd !== null && amountUsd !== "" &&
        (!Number.isFinite(Number(amountUsd)) || Number(amountUsd) <= 0 || Number(amountUsd) > 10_000_000))
    ) {
      return NextResponse.json({ error: "Invalid invoice request fields." }, { status: 400 });
    }

    const invoice = await createEnterpriseInvoiceRequest({
      organizationId: orgId,
      companyName,
      billingContactName: billingContactName || "Procurement Manager",
      billingEmail,
      purchaseOrderNumber,
      taxIdOrGst,
      plan: plan || "fleet",
      amountUsd: amountUsd ? Number(amountUsd) : undefined,
      paymentTerms: paymentTerms || "NET_30",
      userId: session.user.id,
      userRole: session.user.role,
    });

    return NextResponse.json({
      success: true,
      message: `Enterprise Net-30 invoice #${invoice.invoiceNumber} created. Remittance instructions dispatched.`,
      invoice,
    }, { status: 201 });
  } catch (err: unknown) {
    console.error("[API Error] app/api/billing/enterprise-invoice/route.ts:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
