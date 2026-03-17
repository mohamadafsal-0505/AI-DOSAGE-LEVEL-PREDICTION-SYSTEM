import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText, Clock, AlertTriangle, CheckCircle } from "lucide-react"

export function SurgeryLogProtocols() {
  const protocols = [
    {
      id: 1,
      title: "Pre-operative Assessment",
      status: "completed",
      time: "08:00",
      description: "Patient vitals checked, consent obtained, fasting confirmed",
      priority: "high"
    },
    {
      id: 2,
      title: "Anesthesia Induction",
      status: "in-progress",
      time: "08:30",
      description: "Administering induction agents as per AI prediction",
      priority: "high"
    },
    {
      id: 3,
      title: "Intra-operative Monitoring",
      status: "pending",
      time: "09:00",
      description: "Continuous vital signs monitoring, depth of anesthesia assessment",
      priority: "high"
    },
    {
      id: 4,
      title: "Fluid Management",
      status: "pending",
      time: "09:30",
      description: "IV fluid administration based on patient parameters",
      priority: "medium"
    },
    {
      id: 5,
      title: "Post-operative Recovery",
      status: "pending",
      time: "11:00",
      description: "PACU monitoring, pain management, discharge criteria",
      priority: "high"
    }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "in-progress":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "pending":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>
      case "in-progress":
        return <Badge variant="default" className="bg-blue-100 text-blue-800">In Progress</Badge>
      case "pending":
        return <Badge variant="outline">Pending</Badge>
      default:
        return <Badge variant="secondary">Unknown</Badge>
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-l-red-500"
      case "medium":
        return "border-l-yellow-500"
      case "low":
        return "border-l-green-500"
      default:
        return "border-l-gray-500"
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Surgery Log & Protocols
        </CardTitle>
        <CardDescription>
          Real-time surgical procedure tracking and protocol adherence
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {protocols.map((protocol) => (
              <div
                key={protocol.id}
                className={`p-4 border-l-4 rounded-r-lg bg-card border ${getPriorityColor(protocol.priority)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {getStatusIcon(protocol.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{protocol.title}</h4>
                        {getStatusBadge(protocol.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {protocol.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {protocol.time}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}