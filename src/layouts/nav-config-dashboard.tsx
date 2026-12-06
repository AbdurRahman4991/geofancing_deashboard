import type { ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { SvgColor } from 'src/components/svg-color';
import type { Menu } from '../../redux/service/menuSlice';

const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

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
      icon: menu.icon ? <Icon icon={menu.icon} /> : icon('ic-analytics'),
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
      icon: icon('ic-analytics'),
      children: group.items,
    }));

  return [
    { title: 'Dashboard', path: '/', icon: icon('ic-analytics') },
    ...dynamicGroups,
  ];
}
