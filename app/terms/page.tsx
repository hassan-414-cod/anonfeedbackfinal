import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/features/legal/TextPage";

export const metadata: Metadata = { title: "Terms", description: "The agreement for using Anon-Feedback." };

export default function Page() {
  return (
    <TextPage
      title="Terms"
      intro="By using Anon-Feedback you agree to the following."
      updated="December 2026"
      sections={[
        { title: "Your account", text: "Keep your password to yourself. You are responsible for what happens through your account, also when you post anonymously." },
        {
          title: "Your work stays yours",
          text: "You keep all rights to what you upload. You allow us to store it and show it to the people you chose: everyone, or only you. That ends when you delete it.",
        },
        {
          title: "What you may post",
          text: <>Only things you have the right to share, and nothing illegal or harmful. The <Link href="/guidelines" className="text-acid font-bold hover:underline">community rules</Link> are part of these terms. We can hide content and close accounts that break them.</>,
        },
        {
          title: "Feedback is an opinion",
          text: "Feedback comes from other members, not from us. It isn't legal, financial or medical advice. Check important decisions with a professional.",
        },
        {
          title: "Buying and selling",
          text: "A sale is an agreement between the buyer and the seller. We are not a party to it, we don't handle payments, and we can't guarantee what is sold.",
        },
        { title: "Plans", text: "Pro is a demo at the moment: it can be switched on and off and nothing is charged. We'll ask you before that changes." },
        { title: "No guarantees", text: "We do our best to keep the site running and your data safe, but it's offered as it is. Keep your own copy of anything important." },
        { title: "Changes", text: "When these terms change, the date at the top changes too." },
      ]}
    />
  );
}
