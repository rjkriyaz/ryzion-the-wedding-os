import { useModuleRegistry } from "@/components/ryzion-app/modules";

export function useVocab() {
  const { businessType } = useModuleRegistry();
  
  // We determine if we are in wedding mode based on businessType.
  // "planner" represents "Wedding Planner" by default.
  const isWedding = businessType === "planner";

  return {
    clientLabel: isWedding ? "Couple" : "Client",
    primaryClient: isWedding ? "Bride" : "Primary Client",
    secondaryClient: isWedding ? "Groom" : "Secondary Client",
    eventDate: isWedding ? "Wedding Date" : "Event Date",
    eventLabel: isWedding ? "Wedding" : "Event",
    digitalInvitation: isWedding ? "Wedding Invitation" : "Digital Invitation",
    servicePackage: isWedding ? "Wedding Package" : "Service Package",
    checklistLabel: isWedding ? "Wedding Checklist" : "Event Checklist",
    galleryLabel: isWedding ? "Wedding Gallery" : "Event Gallery",
    crmLabel: isWedding ? "Wedding CRM" : "Event CRM",
    leadLabel: isWedding ? "Wedding Lead" : "Lead",
    bookingLabel: isWedding ? "Wedding Booking" : "Event Booking",
    contractLabel: isWedding ? "Wedding Contract" : "Service Agreement",
    albumLabel: isWedding ? "Wedding Album" : "Gallery Album",
    storyLabel: isWedding ? "Wedding Story" : "Event Story",
    teamLabel: isWedding ? "Wedding Team" : "Event Team",
    vendorLabel: isWedding ? "Wedding Vendor" : "Event Vendor",
  };
}
