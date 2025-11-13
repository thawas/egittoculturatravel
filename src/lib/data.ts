import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc } from "firebase/firestore";
import { Tour, Post, Category, Settings, Localization } from "./definitions";

const { firestore } = initializeFirebase();

async function fetchData<T>(collectionName: string): Promise<T[]> {
  const db = getFirestore();
  const querySnapshot = await getDocs(collection(db, collectionName));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
}

export async function getTours(): Promise<Tour[]> {
  return fetchData<Tour>('tours');
}

export async function getPosts(): Promise<Post[]> {
    return fetchData<Post>('posts');
}

export async function getCategories(): Promise<Category[]> {
    return fetchData<Category>('categories');
}

export async function getSettings(): Promise<Settings | null> {
    const data = await fetchData<Settings>('settings');
    return data.length > 0 ? data[0] : null;
}

export async function getLocalizations(): Promise<Localization[]> {
    return fetchData<Localization>('localization');
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
    const tours = await getTours();
    return tours.find(tour => Object.values(tour.slug).includes(slug)) || null;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
    const posts = await getPosts();
    return posts.find(post => Object.values(post.slug).includes(slug)) || null;
}
