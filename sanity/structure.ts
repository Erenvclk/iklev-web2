import type { StructureResolver } from "sanity/structure";

// "Site Ayarları" tek belgedir (singleton). Studio'da hep bu belge açılır ve
// sitede de bu kimlikle okunur; yeni ayar belgesi oluşturulamaz.
export const SETTINGS_TYPE = "ayarlar";
export const SETTINGS_DOCUMENT_ID = "b798cf07-5e03-4a6f-a714-254e4ae779a7";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("İçerik")
    .items([
      S.documentTypeListItem("haber").title("Haber"),
      S.documentTypeListItem("yonetimKurulu").title("Yönetim Kurulu Üyesi"),
      S.divider(),
      S.listItem()
        .title("Site Ayarları")
        .id(SETTINGS_TYPE)
        .child(
          S.document()
            .schemaType(SETTINGS_TYPE)
            .documentId(SETTINGS_DOCUMENT_ID)
            .title("Site Ayarları")
        ),
    ]);
