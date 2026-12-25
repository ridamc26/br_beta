import { currentCustomer, garageOf } from "@/lib/account";
import type { Kind } from "@/lib/enquiry";
import { EnquiryForm, ServiceForm, TestRideForm } from "./forms";

/** The booking forms, filled in for signed-in customers. */
async function me() {
  const c = await currentCustomer();
  return c ? { name: c.name, phone: c.phone, email: c.email } : undefined;
}

export async function MyTestRideForm({ defaultModel }: { defaultModel?: string }) {
  return <TestRideForm defaultModel={defaultModel} me={await me()} />;
}
export async function MyEnquiryForm(p: { defaultKind?: Kind; defaultModel?: string }) {
  return <EnquiryForm {...p} me={await me()} />;
}
export async function MyServiceForm() {
  const c = await currentCustomer();
  const bikes = c ? await garageOf(c.id).catch(() => []) : [];
  return <ServiceForm me={await me()} bikes={bikes.map((b) => ({ model: b.model, reg_number: b.reg_number }))} />;
}
