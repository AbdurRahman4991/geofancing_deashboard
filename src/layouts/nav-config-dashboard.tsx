import type { ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { SvgColor } from 'src/components/svg-color';
import type { Menu } from '../../redux/service/menuSlice';

const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

const localIconByKeyword: Array<[string, string]> = [
  ['dashboard', 'ic-dashboard'],
  ['access', 'ic-access'],
  ['approval', 'ic-approval'],
  ['attendance', 'ic-attendance'],
  ['field force', 'ic-field-force'],
  ['field-force', 'ic-field-force'],
  ['geography', 'ic-geography'],
  ['hierarchy', 'ic-hierarchy'],
  ['hr', 'ic-hr'],
  ['human resource', 'ic-hr'],
  ['market', 'ic-market'],
  ['product', 'ic-product'],
  ['report', 'ic-reports'],
  ['sales', 'ic-sales'],
  ['company', 	'ic-company'],
  ['division', 	'ic-division'],
  ['department', 	'ic-department'],
  ['section', 	'ic-section'],
  ['designation', 	'ic-designation'],
  ['business Unit', 	'ic-business-unit'],
  ['nature of Employment', 	'ic-employment'],
  ['employee', 	'ic-employee'],
  ['meal', 'ic-product'],
  ['users', 	'ic-users'],
];

const getNavIcon = (label: string, iconName?: string | null): ReactNode => {
  const normalizedLabel = label.toLowerCase();
  const localIcon = localIconByKeyword.find(([keyword]) => normalizedLabel.includes(keyword))?.[1];
  if (localIcon) return icon(localIcon);
  return iconName ? <Icon icon={iconName} /> : icon('ic-dashboard');
};

export type NavItem = {
  title: string;
  path?: string;
  icon?: ReactNode;
  info?: ReactNode;
  children?: NavItem[];
};

const normalizePath = (route: string | null): string | undefined => {
  const value = route?.trim();
  if (!value) return undefined;
  return value.startsWith('/') ? value : `/${value}`;
};

export function buildNavData(menus: Menu[]): NavItem[] {
  const activeMenus = menus.filter((menu) => menu.is_active);
  const menusByParent = new Map<number | null, Menu[]>();
  activeMenus.forEach((menu) => {
    const siblings = menusByParent.get(menu.parent_id) ?? [];
    siblings.push(menu);
    menusByParent.set(menu.parent_id, siblings);
  });

  menusByParent.forEach((siblings) => siblings.sort((a, b) => a.sort_order - b.sort_order));

  const toNavItem = (menu: Menu): NavItem => {
    const children = (menusByParent.get(menu.id) ?? []).map(toNavItem);
    return {
      title: menu.name,
      path: normalizePath(menu.route),
      icon: getNavIcon(menu.name, menu.icon),
      ...(children.length ? { children } : {}),
    };
  };

  const moduleGroups = new Map<number, { title: string; sortOrder: number; items: NavItem[] }>();
  activeMenus
    .filter((menu) => !menu.parent_id)
    .forEach((menu) => {
      const group = moduleGroups.get(menu.module_id) ?? {
        title: menu.module?.name ?? 'Other',
        sortOrder: menu.module?.sort_order ?? Number.MAX_SAFE_INTEGER,
        items: [],
      };
      group.items.push(toNavItem(menu));
      moduleGroups.set(menu.module_id, group);
    });

  const dynamicGroups: NavItem[] = Array.from(moduleGroups.values())
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((group) => ({
      title: group.title,
      icon: getNavIcon(group.title),
      children: group.items,
    }));

  const hasMealBillingRoute = activeMenus.some((menu) => normalizePath(menu.route)?.replace(/\/$/, '') === '/meal-billing');
  if (!hasMealBillingRoute) {
    const mealGroup = dynamicGroups.find((group) => group.title.toLowerCase().includes('meal'));
    const mealBillsItem: NavItem = { title: 'Meal Billing', path: '/meal-billing', icon: getNavIcon('meal billing') };
    if (mealGroup) mealGroup.children.push(mealBillsItem);
    else dynamicGroups.push({ title: 'Meal Management', icon: getNavIcon('meal management'), children: [mealBillsItem] });
  }

  return [
    { title: 'Dashboard', path: '/', icon: icon('ic-dashboard') },
    ...dynamicGroups,
  ];
}
