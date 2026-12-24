import type { Metadata } from "next";
import TextPage from "@/features/legal/TextPage";

export const metadata: Metadata = { title: "Privacy", description: "What we store, who can see it, and how to delete it." };

export default function Page() {
  return (
    <TextPage
      title="Privacy"
      intro="What we store, who can see it, and how to delete it. In plain words."
      updated="December 2026"
      sections={[
        {
          title: "What we store",
          points: [
            "Your email address and your password. The password is stored scrambled (hashed), so we can't read it.",
            "What you put in your profile: name, field, designation, company and bio.",
            "What you post: projects, files, comments, votes, messages, offers and reports.",
          ],
        },
        {
          title: "What other people see",
          points: [
            "Never your email address.",
            "When you show your name: your name and profile next to what you post.",
            "When you're anonymous: only a random handle. Think about what your text, files and links say about you, because we can't hide that.",
            "Hidden projects are visible only to you. Direct messages are visible to you and the other person.",
          ],
        },
        {
          title: "Anonymous to others, not to us",
          text: "Anonymous posts still belong to an account in our database. We need that to let you manage them and to act on abuse. Moderators see the content that people report.",
        },
        {
          title: "Cookies and your browser",
          points: [
            "One cookie keeps you logged in. We use no advertising or tracking cookies.",
            "Your browser remembers your theme and which comments you've already seen.",
            "Project pictures and links can come from other websites, which may then see that your browser asked for them.",
          ],
        },
        {
          title: "Deleting your data",
          text: "Settings → Delete account removes your account with your profile, projects, comments and messages. It can't be undone.",
        },
      ]}
    />
  );
}
