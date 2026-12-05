export type ResumeEntry = {
  year?: number | string;
  month?: number | string;
  text: string;
};

export type Resume = {
  createdAt: string;
  photoPath?: string;
  name: string;
  kana: string;
  birthDate: string;
  age: number | string;
  gender: string;
  address: string;
  addressKana: string;
  phone: string;
  email: string;
  contactAddress: string;
  contactAddressKana: string;
  contactPhone: string;
  contactEmail: string;
  education: ResumeEntry[];
  workExperience: ResumeEntry[];
  licenses: ResumeEntry[];
  motivation: string;
  requests: string;
};
