import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
            <h1 className="text-2xl font-semibold">Access denied</h1>
            <p className="max-w-md text-sm text-muted-foreground">
                You are signed in, but your account role does not have permission to view this page.
            </p>
            <div className="flex gap-2">
                <Link href="/">
                    <Button variant="outline">Go Home</Button>
                </Link>
                <Link href="/sign-in">
                    <Button>Sign In</Button>
                </Link>
            </div>
        </main>
    );
}
