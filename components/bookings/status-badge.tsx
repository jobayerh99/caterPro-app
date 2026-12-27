import { Badge } from "@/components/ui/badge";
import {
    BOOKING_STATUS_LABELS,
    PAYMENT_STATUS_LABELS,
    type BookingStatus,
    type PaymentStatus,
} from "@/lib/type/booking";

const bookingVariant: Record<BookingStatus, "gold" | "default" | "secondary" | "outline"> = {
    pending: "gold",
    confirmed: "default",
    preparation: "default",
    in_progress: "default",
    completed: "default",
    rejected: "secondary",
    cancelled: "secondary",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
    return <Badge variant={bookingVariant[status]}>{BOOKING_STATUS_LABELS[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
    return (
        <Badge variant={status === "paid" ? "default" : status === "pending" ? "outline" : "secondary"}>
            {PAYMENT_STATUS_LABELS[status]}
        </Badge>
    );
}
