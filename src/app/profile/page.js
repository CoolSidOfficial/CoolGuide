import ProfileView from "@/components/profile/ProfileView";

export const metadata = {
  title: "My profile",
  description: "Your preferences, saved products, posts, comments and rewards on CoolGuide.",
  robots: { index: false, follow: true },
};

export default function ProfilePage() {
  return (
    <div className="container-page py-10 pb-28 sm:py-14">
      <ProfileView />
    </div>
  );
}
