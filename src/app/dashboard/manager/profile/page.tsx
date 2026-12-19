import { BusinessProfileForm, PersonalProfileForm } from "@/components/ProfileForms";
import { PageHeader } from "@/components/ui";

export default function ManagerProfile() {
  return (
    <>
      <PageHeader title="Business profile" text="Customers see your business details on every package." />
      <BusinessProfileForm />
      <h2 className="mb-3 mt-10 text-lg font-bold text-pine-900">Personal profile</h2>
      <PersonalProfileForm />
    </>
  );
}
