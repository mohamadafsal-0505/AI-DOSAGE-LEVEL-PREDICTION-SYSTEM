import { Syringe, Bell, Bot, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface DashboardHeaderProps {
  onDosageLogClick: () => void
  currentView: 'dashboard' | 'dosage-log'
}

export function DashboardHeader({ onDosageLogClick, currentView }: DashboardHeaderProps) {
  return (
    <header className="border-b-2 border-secondary bg-card">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-secondary">
              <Syringe className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-secondary">AnesthesiaDose AI</h1>
              <p className="text-xs text-muted-foreground">CDSS</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={onDosageLogClick}
              className={`text-sm font-medium transition-colors ${
                currentView === 'dosage-log'
                  ? 'text-primary'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              DOSAGE LOG
            </button>
          
           
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-secondary">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Notifications</span>
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:flex text-muted-foreground hover:text-secondary">
              <Bot className="h-5 w-5" />
              <span className="sr-only">AI Agent</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground hover:text-secondary">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Dashboard</DropdownMenuItem>
                <DropdownMenuItem>Patients</DropdownMenuItem>
                <DropdownMenuItem>Surgery Log</DropdownMenuItem>
                <DropdownMenuItem>Protocols</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
