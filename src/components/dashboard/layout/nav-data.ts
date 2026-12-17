import Box from "@lucide/solid/icons/box";
import Grid3X3 from "@lucide/solid/icons/grid-3x3";
import LayoutDashboard from "@lucide/solid/icons/layout-dashboard";
import Palette from "@lucide/solid/icons/palette";
import Ruler from "@lucide/solid/icons/ruler";
import Settings from "@lucide/solid/icons/settings";
import ShoppingCart from "@lucide/solid/icons/shopping-cart";

export const dashboardNav = [
  {
    labelKey: "dashboard.nav.overview",
    items: [
      {
        titleKey: "dashboard.nav.dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    labelKey: "dashboard.nav.catalog",
    items: [
      {
        titleKey: "dashboard.nav.products",
        href: "/dashboard/products",
        icon: Box,
      },
      {
        titleKey: "dashboard.nav.categories",
        href: "/dashboard/categories",
        icon: Grid3X3,
      },
      {
        titleKey: "dashboard.nav.colors",
        href: "/dashboard/colors",
        icon: Palette,
      },
      {
        titleKey: "dashboard.nav.editions",
        href: "/dashboard/editions",
        icon: Ruler,
      },
    ],
  },
  {
    labelKey: "dashboard.nav.operations",
    items: [
      {
        titleKey: "dashboard.nav.orders",
        href: "/dashboard/orders",
        icon: ShoppingCart,
      },
    ],
  },
  {
    labelKey: "dashboard.nav.account",
    items: [
      {
        titleKey: "dashboard.nav.settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];
