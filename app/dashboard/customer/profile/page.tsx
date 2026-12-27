import { ProfileForm } from "@/components/profile/profile-form";

export default function CustomerProfilePage() {
    return (
        <div className="flex flex-col gap-5">
            <h2 className="font-heading text-2xl font-semibold">My Profile</h2>
            <ProfileForm variant="customer" />
        </div>
    );
}
