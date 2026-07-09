import { getDictionary } from "@/lib/i18n/dictionaries";
import { ContactForm } from "@/components/contact-form";
import { Locale } from "@/lib/i18n/config";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang);

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-2xl font-semibold tracking-tight">
        {dict.contact.title}
      </h1>
      <ContactForm dict={dict.contact} />
    </div>
  );
}
