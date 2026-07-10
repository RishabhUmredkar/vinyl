import { LocalCatalogProvider } from "./LocalCatalogProvider";
import { IndexedDBUserProvider } from "./IndexedDBUserProvider";

// One shared instance of each provider for the whole app. If storage is
// ever swapped (e.g. LocalCatalogProvider -> S3Provider, or
// IndexedDBUserProvider -> FirestoreUserProvider), this is the only file
// that changes.
export const catalogProvider = new LocalCatalogProvider();
export const userDataProvider = new IndexedDBUserProvider();