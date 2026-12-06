import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useI18n } from "@/lib/i18n";

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
}

export function DeleteDialog(props: DeleteDialogProps) {
  const { t } = useI18n();

  return (
    <AlertDialog open={props.open} onOpenChange={props.onOpenChange}>
      <AlertDialogContent class="dashboard-theme">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {props.title ?? t("dashboard.deleteDialog.title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {props.description ?? t("dashboard.deleteDialog.description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("dashboard.actions.cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={props.onConfirm} variant="destructive">
            {t("dashboard.actions.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
