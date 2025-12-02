'use client';
import AILogViewer from '../_components/AILogViewer';
import { useFirebase } from '@/firebase';
import NotAuthorizedPage from '@/app/(public-admin)/admin/not-authorized/page';

export default function AILogViewerPage() {
    const { user, loading } = useFirebase();

    if (loading) {
        return <div>Loading...</div>; // Or a skeleton loader
    }

    // This is a simple check. For production, you'd use a more robust role system.
    if (user?.email !== 'thawas@gmail.com') {
        return <NotAuthorizedPage />;
    }

    return <AILogViewer />;
}
