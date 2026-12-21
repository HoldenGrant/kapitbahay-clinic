// Credits for the stock photos currently used on the public site.
// Source of truth for all photos (including unused ones): docs/photo-credits.md.
// Keep this list in step with it when a photo is added, swapped or removed.

export type PhotoCredit = {
  file: string;
  shows: string;
  photographer: string;
  source: string;
  licence: "Pexels License" | "Unsplash License";
};

export const LICENCE_URLS = {
  "Pexels License": "https://www.pexels.com/license/",
  "Unsplash License": "https://unsplash.com/license",
} as const;

export const PHOTO_CREDITS: readonly PhotoCredit[] = [
  { file: "stock/doctor-hero-unsplash-portrait.jpg", shows: "A doctor in a white coat and face mask (home hero)", photographer: "Fotos", source: "https://unsplash.com/photos/a-doctor-with-a-mask-wdauQdqoKII", licence: "Unsplash License" },
  { file: "waiting.jpg", shows: "Two armchairs, a side table and a plant", photographer: "The Grid Rooms", source: "https://unsplash.com/photos/two-olive-green-armchairs-with-a-side-table-and-plant-SD1BHUbo7c8", licence: "Unsplash License" },
  { file: "stock/doctor-portrait-1.jpg", shows: "An older doctor in a white coat", photographer: "Hiếu Lê", source: "https://www.pexels.com/photo/38618420/", licence: "Pexels License" },
  { file: "stock/doctor-portrait-2.jpg", shows: "A doctor with arms crossed", photographer: "Hiếu Lê", source: "https://www.pexels.com/photo/38618414/", licence: "Pexels License" },
  { file: "stock/doctor-portrait-3.jpg", shows: "A young doctor smiling with a folder", photographer: "Tran Nhu Tuan", source: "https://www.pexels.com/photo/15641079/", licence: "Pexels License" },
  { file: "stock/doctor-with-family.jpg", shows: "A doctor consulting a mother and child", photographer: "Vitaly Gariev", source: "https://www.pexels.com/photo/39192396/", licence: "Pexels License" },
  { file: "stock/pediatric-checkup.jpg", shows: "A doctor checking a girl's arm", photographer: "Pavel Danilyuk", source: "https://www.pexels.com/photo/7653122/", licence: "Pexels License" },
  { file: "stock/nurse-blood-pressure.jpg", shows: "A nurse taking an older man's blood pressure", photographer: "Antoni Shkraba", source: "https://www.pexels.com/photo/7345467/", licence: "Pexels License" },
  { file: "stock/elderly-patient-family-doctor.jpg", shows: "A doctor with an older man and a boy", photographer: "Vitaly Gariev", source: "https://www.pexels.com/photo/39192359/", licence: "Pexels License" },
  { file: "stock/waiting-area.jpg", shows: "A bright waiting room with chairs and a counter", photographer: "Los Muertos Crew", source: "https://www.pexels.com/photo/8459996/", licence: "Pexels License" },
  { file: "stock/stethoscope-closeup.jpg", shows: "Hands holding a stethoscope", photographer: "Felipe Queiroz", source: "https://www.pexels.com/photo/20100299/", licence: "Pexels License" },
  { file: "stock/pharmacist.jpg", shows: "A pharmacist reading a medicine bottle", photographer: "World Sikh Organization of Canada", source: "https://www.pexels.com/photo/14797855/", licence: "Pexels License" },
  { file: "stock/family-walking-sunset.jpg", shows: "A family walking on a path at golden hour", photographer: "Seljan Salimova", source: "https://www.pexels.com/photo/33769426/", licence: "Pexels License" },
  { file: "stock/smiling-patient-closeup.jpg", shows: "A close-up of a smiling woman", photographer: "Vitaly Gariev", source: "https://www.pexels.com/photo/39842832/", licence: "Pexels License" },
  { file: "stock/smiling-patient-2.jpg", shows: "A smiling woman in a beige shirt", photographer: "Kindel Media", source: "https://www.pexels.com/photo/7651642/", licence: "Pexels License" },
  { file: "stock/grandmother-grandchild-philippines.jpg", shows: "An older woman carrying a toddler outdoors", photographer: "Bhen Tech", source: "https://www.pexels.com/photo/an-elderly-woman-carrying-a-child-13067145/", licence: "Pexels License" },
];
