import { PersonalProfileForm } from "@/components/ProfileForms";
import { PageHeader } from "@/components/ui";

export default function CustomerProfile() {
  return (<><PageHeader title="My profile" text="Update your name, photo and contact details." /><PersonalProfileForm /></>);
}
