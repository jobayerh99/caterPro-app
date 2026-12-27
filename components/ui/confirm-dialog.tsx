import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel?: string;
    isConfirming?: boolean;
    onConfirm: () => void;
}

/** Reusable destructive-action confirmation (first use: package delete). */
export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = "Delete",
    isConfirming = false,
    onConfirm,
}: ConfirmDialogProps) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 bg-black/50 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
                <Dialog.Popup className="fixed top-1/2 left-1/2 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-xl transition-all duration-200 outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                    <Dialog.Title className="font-heading text-xl font-semibold">{title}</Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {description}
                    </Dialog.Description>
                    <div className="mt-6 flex justify-end gap-2">
                        <Dialog.Close render={<Button variant="outline" disabled={isConfirming} />}>
                            Cancel
                        </Dialog.Close>
                        <Button variant="destructive" onClick={onConfirm} disabled={isConfirming}>
                            {isConfirming ? "Working..." : confirmLabel}
                        </Button>
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
