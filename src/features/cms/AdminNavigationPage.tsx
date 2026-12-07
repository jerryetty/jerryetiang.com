import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Save, Trash2 } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { MenuItem, NavigationMenu } from '../../types';
import { isSafeHttpUrl } from '../../lib/validation';
import { SeoHead } from '../../components/layout/SeoHead';
import { Card } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Checkbox, Select, TextInput } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminNavigationPage: React.FC = () => {
  const { pushToast } = useToast();
  const [menus, setMenus] = useState<NavigationMenu[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiClient.admin.listNavigation().then(setMenus);
  }, []);

  const updateMenu = (loc: NavigationMenu['location'], items: MenuItem[]) => {
    setMenus((prev) =>
      prev.map((m) =>
        m.location === loc
          ? { ...m, items: items.map((item, idx) => ({ ...item, display_order: idx + 1 })) }
          : m
      )
    );
  };

  const handleSave = async () => {
    for (const m of menus) {
      for (const item of m.items) {
        if (!isSafeHttpUrl(item.target_href)) {
          pushToast({
            title: 'Invalid URL blocked',
            description: `"${item.label}" uses an unsafe URL scheme.`,
            tone: 'error',
          });
          return;
        }
      }
    }
    setSaving(true);
    const saved = await apiClient.admin.saveNavigation(menus);
    setMenus(saved);
    setSaving(false);
    pushToast({ title: 'Navigation menus updated', tone: 'success' });
  };

  return (
    <RequirePermission permission="navigation.manage">
      <SeoHead title="Navigation — CMS" description="Manage header and footer menus." noindex />

      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Navigation Menus</h1>
          <p className="text-sm text-slate-600">
            Configure menu item labels, targets, visibility, and keyboard-accessible display order.
          </p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Menus
        </Button>
      </div>

      <div className="space-y-6">
        {menus.map((menu) => (
          <Card key={menu.location} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{menu.name}</h2>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  updateMenu(menu.location, [
                    ...menu.items,
                    {
                      id: `nav_${Date.now()}`,
                      label: 'New Link',
                      target_type: 'internal_page',
                      target_href: '/about',
                      display_order: menu.items.length + 1,
                      visible: true,
                    },
                  ])
                }
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {menu.items.map((item, idx) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center rounded border border-slate-200 p-3">
                  <div className="md:col-span-3">
                    <TextInput
                      aria-label="Menu label"
                      value={item.label}
                      onChange={(e) => {
                        const copy = [...menu.items];
                        copy[idx] = { ...item, label: e.target.value };
                        updateMenu(menu.location, copy);
                      }}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Select
                      aria-label="Target type"
                      value={item.target_type}
                      onChange={(e) => {
                        const copy = [...menu.items];
                        copy[idx] = { ...item, target_type: e.target.value as MenuItem['target_type'] };
                        updateMenu(menu.location, copy);
                      }}
                    >
                      <option value="internal_page">Internal Page</option>
                      <option value="external_url">External URL</option>
                    </Select>
                  </div>
                  <div className="md:col-span-3">
                    <TextInput
                      aria-label="Destination path or URL"
                      value={item.target_href}
                      onChange={(e) => {
                        const copy = [...menu.items];
                        copy[idx] = { ...item, target_href: e.target.value };
                        updateMenu(menu.location, copy);
                      }}
                    />
                  </div>
                  <div className="md:col-span-3 flex items-center justify-end gap-1">
                    <Checkbox
                      label="Visible"
                      checked={item.visible}
                      onChange={(e) => {
                        const copy = [...menu.items];
                        copy[idx] = { ...item, visible: e.target.checked };
                        updateMenu(menu.location, copy);
                      }}
                    />
                    <IconButton
                      size="sm"
                      label="Move up"
                      disabled={idx === 0}
                      onClick={() => {
                        const copy = [...menu.items];
                        [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                        updateMenu(menu.location, copy);
                      }}
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      size="sm"
                      label="Move down"
                      disabled={idx === menu.items.length - 1}
                      onClick={() => {
                        const copy = [...menu.items];
                        [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                        updateMenu(menu.location, copy);
                      }}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      size="sm"
                      variant="danger"
                      label="Remove menu item"
                      onClick={() =>
                        updateMenu(
                          menu.location,
                          menu.items.filter((x) => x.id !== item.id)
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </RequirePermission>
  );
};
