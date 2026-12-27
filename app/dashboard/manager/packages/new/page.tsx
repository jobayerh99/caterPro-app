import { PackageForm } from "@/components/manager/package-form";

export default function NewPackagePage() {
    return (
        <div className="flex flex-col gap-5">
            <h2 className="font-heading text-2xl font-semibold">Create Package</h2>
            <PackageForm />
        </div>
    );
}
