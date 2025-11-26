import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { Timestamp } from "firebase/firestore";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// This function is safe for both client and server, so it's placed in utils.
export function mapDocToData<T>(doc: { id: string, data: () => any }): T {
  const data = doc.data();

  // Helper to convert Timestamps
  const convertTimestamps = (data: any): any => {
    if (!data) return data;

    if (Array.isArray(data)) {
        return data.map(item => convertTimestamps(item));
    }

    if (data instanceof Timestamp) {
        return data.toDate().toISOString();
    }

    if (typeof data === 'object' && data !== null) {
        const newObj: { [key: string]: any } = {};
        for (const key in data) {
            if (Object.prototype.hasOwnProperty.call(data, key)) {
                newObj[key] = convertTimestamps(data[key]);
            }
        }
        return newObj;
    }

    return data;
  }
  
  const serializedData = convertTimestamps(data);

  return { id: doc.id, ...serializedData } as T;
}
