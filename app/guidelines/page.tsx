import type { Metadata } from "next";
import TextPage from "@/features/legal/TextPage";

export const metadata: Metadata = { title: "Community rules", description: "How to give and get feedback that helps." };

export default function Page() {
  return (
    <TextPage
      title="Community rules"
      intro="Honest is good. Cruel is not. These rules keep feedback useful for everyone."
      updated="December 2026"
      sections={[
        {
          title: "Give feedback you'd want to get",
          points: [
            "Talk about the work, not the person.",
            "Say what's wrong and why, and what you would try next.",
            "“This is bad” helps no one. If you can't add a reason, a vote is enough.",
          ],
        },
        {
          title: "Share only what's yours to share",
          points: [
            "Post your own work, or work you have permission to show.",
            "Leave out other people's private details, your employer's secrets, passwords and keys.",
            "Say so when something is a copy, a template or made with others.",
          ],
        },
        {
          title: "Being anonymous isn't a free pass",
          points: [
            "No harassment, threats, hate or sexual content.",
            "No trying to find out or reveal who an anonymous person is.",
            "No spam, fake reviews or several accounts to push your own projects.",
          ],
        },
        {
          title: "Buying and selling",
          points: [
            "Describe what you sell truthfully.",
            "Buyer and seller agree payment and hand-over between them. We don't handle the money.",
            "Never send passwords or card numbers in chat.",
          ],
        },
        {
          title: "When someone breaks the rules",
          text: "Use the flag on any project, comment or message. Moderators look at each report and can hide the content or ban the account.",
        },
      ]}
    />
  );
}
