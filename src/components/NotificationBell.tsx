import { useMutation, useQuery } from "convex/react";
import { Bell, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export function NotificationBell() {
  const unread = useQuery(api.notificationsSvc.unreadCount);
  const notifications = useQuery(api.notificationsSvc.myNotifications);
  const markAllRead = useMutation(api.notificationsSvc.markAllRead);
  const markRead = useMutation(api.notificationsSvc.markRead);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-md hover:bg-muted transition-colors"
      >
        <Bell className="w-5 h-5" />
        {(unread ?? 0) > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-50 w-80 max-h-96 overflow-y-auto rounded-lg border border-border bg-background shadow-xl">
            <div className="flex items-center justify-between p-3 border-b">
              <h4 className="font-semibold text-sm">Notifications</h4>
              {(unread ?? 0) > 0 && (
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => markAllRead()}>
                  <Check className="w-3 h-3 mr-1" /> Mark all read
                </Button>
              )}
            </div>
            <div className="divide-y divide-border">
              {!notifications || notifications.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No notifications yet</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    onClick={() => { if (!n.isRead) markRead({ id: n._id }); }}
                    className={`p-3 cursor-pointer hover:bg-muted/50 transition-colors ${!n.isRead ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex items-start gap-2">
                      {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-xs text-muted-foreground">{n.body}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {new Date(n.sentAt).toLocaleDateString()} {new Date(n.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
