
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function NotAuthorizedPage() {
    const { user, auth } = useFirebase();
    const router = useRouter();

    const handleSignOut = async () => {
        if (auth) {
            await auth.signOut();
            router.push('/admin/login');
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle className="text-2xl text-destructive">Not Authorized</CardTitle>
                    <CardDescription>
                        You do not have permission to view the admin dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {user && (
                         <p className="text-sm text-muted-foreground">
                            The account <span className="font-semibold">{user.email}</span> is not registered as an administrator.
                        </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                        Please contact the site owner to request access.
                    </p>
                    <Button onClick={handleSignOut}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
