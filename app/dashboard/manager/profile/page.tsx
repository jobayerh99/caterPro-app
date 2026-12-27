import { ProfileForm } from "@/components/profile/profile-form";

export default function ManagerProfilePage() {
    return (
        <div className="flex flex-col gap-5">
            <h2 className="font-heading text-2xl font-semibold">Business Profile</h2>
            <ProfileForm variant="manager" />
        </div>
    );
}
