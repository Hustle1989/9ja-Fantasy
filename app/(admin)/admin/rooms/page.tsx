import type { Metadata } from "next";
import { RoomsEditor } from "@/components/admin/rooms-editor";

export const metadata: Metadata = { title: "Rooms" };

export default function AdminRoomsPage() {
  return <RoomsEditor />;
}
