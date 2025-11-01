
import { getAllPostsForAdmin } from "@/lib/data";
import { columns } from "./_components/columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

export default async function AdminBlogPage() {
  const posts = await getAllPostsForAdmin();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Blog</h1>
          <p className="mt-2 text-muted-foreground">Create, edit, and manage your blog posts.</p>
        </div>
        <Button asChild>
          <Link href="/admin/blog/new">
            <PlusCircle className="mr-2 h-5 w-5" />
            Add New Post
          </Link>
        </Button>
      </div>
      <DataTable 
        columns={columns} 
        data={posts}
        filterColumn="title"
        filterPlaceholder="Filter by title..."
      />
    </div>
  );
}
