import type { Metadata } from "next";
import { NotificationsList } from "@/components/notifications-list";
import { getPreview } from "@/lib/preview";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const { world } = await getPreview();
  return <NotificationsList notices={world.notifications} />;
}
