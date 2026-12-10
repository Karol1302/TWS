import { defineField, defineType } from "sanity";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Ustawienia stowarzyszenia",
  type: "document",
  fields: [
    defineField({
      name: "organizationName",
      title: "Nazwa stowarzyszenia",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Krótki opis strony",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "email",
      title: "Adres e-mail",
      type: "string",
    }),
    defineField({
      name: "phone",
      title: "Telefon kontaktowy",
      type: "string",
    }),
    defineField({
      name: "address",
      title: "Siedziba / region",
      type: "string",
    }),
    defineField({
      name: "facebookUrl",
      title: "Profil Facebook",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "instagramUrl",
      title: "Profil Instagram",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "supportRecipient",
      title: "Odbiorca darowizny",
      type: "string",
    }),
    defineField({
      name: "supportAccount",
      title: "Numer rachunku bankowego",
      type: "string",
    }),
    defineField({
      name: "supportTransferTitle",
      title: "Sugerowany tytuł przelewu",
      type: "string",
    }),
  ],
});
