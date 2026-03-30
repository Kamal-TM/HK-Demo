export type UserRole = "admin" | "viewer";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface City {
  id: string;
  name: string;
  propertyCount: number;
  builderCount: number;
}

export interface Builder {
  id: string;
  name: string;
  cityId: string;
  cityName: string;
  propertyCount: number;
}

export interface Property {
  id: string;
  name: string;
  builderId: string;
  builderName: string;
  cityId: string;
  cityName: string;
  location: string;
  status: string;
  unitSize: string;
  priceLabel: string;
  imageUrl: string;
}

export interface HierarchyData {
  cities: City[];
  builders: Builder[];
  properties: Property[];
}

export interface Brochure {
  id: string;
  title: string;
  cityId: string;
  cityName: string;
  builderId: string;
  builderName: string;
  propertyId: string;
  propertyName: string;
  type: string;
  fileUrl: string;
  storageBucket: string;
  storagePath: string;
  fileName: string;
  fileType: string;
  fileSize?: number | null;
  uploadedBy: string;
  createdAt: Date;
  isDeleted: boolean;
  deletedAt?: Date | null;
}

export interface BrochureFilters {
  cityId?: string;
  builderId?: string;
  propertyId?: string;
  type?: string;
}

export interface BrochureUploadInput {
  file: File;
  title: string;
  type: string;
  cityId: string;
  cityName: string;
  builderId: string;
  builderName: string;
  propertyId: string;
  propertyName: string;
  uploadedBy: string;
}

export interface BrochureUpdateInput {
  id: string;
  title: string;
  type: string;
  cityId: string;
  cityName: string;
  builderId: string;
  builderName: string;
  propertyId: string;
  propertyName: string;
}

export interface BrochureStats {
  total: number;
  cities: number;
  builders: number;
  properties: number;
}
