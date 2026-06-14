import Link from 'next/link'
import { PlusCircle, Layers } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export async function Nav() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <nav className="border-b bg-background h-14 flex items-center px-4 justify-between sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-primary">
          <Layers className="h-5 w-5 text-[#7B5CF5]" />
          <span>Vibe Mapper</span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger className={buttonVariants({ variant: "ghost", size: "icon", className: "rounded-full" })}>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.user_metadata.avatar_url} alt={user.email || ''} />
                    <AvatarFallback>{user.email?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                  </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-muted-foreground">{user.email}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={
                  <form action="/auth/signout" method="post">
                    <button type="submit" className="w-full text-left">
                      Sign out
                    </button>
                  </form>
                } />
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <Button render={<Link href="/login" />} variant="default" className="bg-[#7B5CF5] hover:bg-[#6848e0] text-white">
            Sign in
          </Button>
        )}
      </div>
    </nav>
  )
}
