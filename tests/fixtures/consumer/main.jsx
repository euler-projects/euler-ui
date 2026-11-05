import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { uiResources } from '@euler/ui-nova/i18n';
import { Button } from '@euler/ui-nova/button';
import { Button as LumaButton } from '@euler/ui-luma/button';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@euler/ui-nova/sheet';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@euler/ui-nova/tooltip';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from '@euler/ui-nova/sidebar';

// Deliberately no library CSS imports; automatic style injection is part of the test contract.
// Pre-inject consumer `@layer utilities` and unlayered styles before library CSS to verify preloaded utility overrides and `!important` reverse layer precedence.
if (typeof document !== 'undefined' && !document.getElementById('consumer-preload-style')) {
  const preStyle = document.createElement('style');
  preStyle.id = 'consumer-preload-style';
  preStyle.textContent = [
    '@layer theme, base, components, utilities;',
    '@layer utilities { .consumer-preloaded-utility { background-color: rgb(20, 120, 90); } .euler-layered-important { height: 26px !important; } }',
    '.consumer-normal-height { height: 42px; }',
    '.consumer-unlayered-important { height: 44px !important; }',
  ].join('\n');
  document.head.prepend(preStyle);
}
void i18n.use(initReactI18next).init({
  lng: 'zh-Hans',
  resources: { 'zh-Hans': { translation: uiResources['zh-Hans'] } },
  interpolation: { escapeValue: false },
});

function App() {
  const [dark, setDark] = useState(false);
  return (
    <TooltipProvider>
      <SidebarProvider style={{ minHeight: '100vh' }}>
        <Sidebar collapsible="icon">
          <SidebarHeader><SidebarTrigger /></SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem><SidebarMenuButton tooltip="User Management"><span>User Management</span></SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem><SidebarMenuButton size="lg" tooltip="Large Entry"><span>Large Entry</span></SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <main style={{ padding: 24, background: 'var(--background)', color: 'var(--foreground)' }}>
            <SidebarTrigger id="content-toggle" />
            <h1 id="native-heading">Plain React Consumer</h1>
            <p>No Tailwind, shadcn, custom Vite plugin, or manual library CSS imports.</p>
            <button id="native-button">Native button, should not be reset by library</button>
            <Button id="theme-toggle" onClick={() => { document.documentElement.classList.toggle('dark', !dark); setDark(!dark); }}>Toggle Theme</Button>
            <h2>Nova</h2>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              {['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'].map((variant) => <Button key={variant} id={`nova-${variant}`} variant={variant}>{variant}</Button>)}
              <Button disabled>Disabled</Button>
              <Button aria-invalid="true">Invalid State</Button>
              <Button id="custom-button" className="business-override">Consumer CSS Override</Button>
              <Button id="preloaded-utility-button" className="consumer-preloaded-utility">Preloaded Utility Override</Button>
              <Button id="important-layered-wins" className="euler-layered-important consumer-normal-height">Layered !important Beats Normal Rule</Button>
              <Button id="important-reverse-layer" className="euler-layered-important consumer-unlayered-important">Verify !important Reverse Layer Precedence</Button>
            </div>
            <div id="leading-parent" className="euler:text-xs">
              <span id="leading-child" className="euler:truncate euler:font-medium">Compact line-height inheritance check</span>
            </div>
            <h2>Luma</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <LumaButton id="luma-default">Luma Default</LumaButton>
              <LumaButton variant="outline">Luma Outline</LumaButton>
            </div>
            <h2>Portals & Focus</h2>
            <Sheet>
              <SheetTrigger render={<Button id="open-sheet" />}>Open Side Sheet</SheetTrigger>
              <SheetContent>
                <SheetHeader><SheetTitle>Bundled Sheet</SheetTitle><SheetDescription>Styles must apply inside body portals.</SheetDescription></SheetHeader>
                <Button id="portal-button">Portal Button</Button>
              </SheetContent>
            </Sheet>
            <Tooltip><TooltipTrigger render={<Button id="tooltip-trigger" variant="outline" />}>Hover Tooltip</TooltipTrigger><TooltipContent>Bundled Tooltip</TooltipContent></Tooltip>
            <style>{'.business-override { background-color: rgb(30, 80, 150); color: white; }'}</style>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
