// SPDX-License-Identifier: Apache-2.0
"use client";

import { Button } from "@/components/okui/button";
import {
  Dialog,
  DialogAction,
  DialogBody,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";
import { Input } from "@/components/okui/input";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/okui/menu";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// The popup surfaces, measured by tests/e2e/geometry.e2e.ts in light and dark, left to right and
// right to left. The overlay level (a popover and a tooltip) is open from the start. The modal level
// (a dialog and a drawer) is opened by the spec, because only one modal can hold the page at a time;
// the dialog holds a popover and a menu, which must open above it. A menu is on the overlay level too,
// and its submenu opens on the same layer, above it.
export function Popups() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Popup surfaces</h1>
        <p className="text-sm text-muted-foreground">
          A popover and a tooltip on the overlay level, a dialog and a drawer on the modal level.
        </p>
      </header>

      <section aria-label="Overlay" data-popups="overlay" className="flex min-h-80 flex-col gap-6">
        <h2 className="text-lg font-semibold">Overlay</h2>
        <div className="flex items-start justify-between gap-6">
          <Popover defaultOpen>
            <PopoverTrigger render={<Button variant="secondary" />}>Share</PopoverTrigger>
            <PopoverContent align="start" arrow showClose>
              <PopoverHeader>
                <PopoverTitle>Share this document</PopoverTitle>
                <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
              </PopoverHeader>
              <Input aria-label="Link" fullWidth defaultValue="ok.dev/share/7f3a" />
              <PopoverFooter>
                <PopoverClose render={<Button variant="secondary" />}>Cancel</PopoverClose>
                <PopoverClose render={<Button />}>Copy link</PopoverClose>
              </PopoverFooter>
            </PopoverContent>
          </Popover>
          <Menu defaultOpen>
            <MenuTrigger render={<Button variant="secondary" />}>Actions</MenuTrigger>
            <MenuContent align="start">
              <MenuItem value="rename" shortcut="mod+r">
                Rename
              </MenuItem>
              <MenuCheckboxItem value="pin" defaultChecked>
                Pin to top
              </MenuCheckboxItem>
              <MenuSub>
                <MenuSubTrigger data-testid="open-submenu">Share</MenuSubTrigger>
                <MenuSubContent>
                  <MenuItem value="copy">Copy link</MenuItem>
                  <MenuItem value="email">Email</MenuItem>
                </MenuSubContent>
              </MenuSub>
              <MenuSeparator />
              <MenuItem value="delete" destructive>
                Delete
              </MenuItem>
            </MenuContent>
          </Menu>
          <Tooltip defaultOpen>
            <TooltipTrigger render={<Button variant="secondary" />}>Save</TooltipTrigger>
            <TooltipContent arrow side="bottom">
              Saves your changes to the draft
            </TooltipContent>
          </Tooltip>
        </div>
      </section>

      <section aria-label="Modal" data-popups="modal" className="flex flex-col gap-6">
        <h2 className="text-lg font-semibold">Modal</h2>
        <div className="flex gap-3">
          <Dialog>
            <DialogTrigger render={<Button variant="secondary" data-testid="open-dialog" />}>
              Open dialog
            </DialogTrigger>
            <DialogContent showClose>
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>Make changes to your profile here.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <div className="flex flex-col gap-3">
                  <Input aria-label="Name" fullWidth defaultValue="Hollis Grant" />
                  <Popover>
                    <PopoverTrigger
                      render={<Button variant="secondary" data-testid="open-nested-popover" />}
                    >
                      Pick a role
                    </PopoverTrigger>
                    <PopoverContent align="start">
                      <PopoverHeader>
                        <PopoverTitle>Role</PopoverTitle>
                        <PopoverDescription>Who can edit this profile.</PopoverDescription>
                      </PopoverHeader>
                    </PopoverContent>
                  </Popover>
                  <Menu>
                    <MenuTrigger
                      render={<Button variant="secondary" data-testid="open-nested-menu" />}
                    >
                      Open a menu
                    </MenuTrigger>
                    <MenuContent align="start">
                      <MenuItem value="duplicate">Duplicate</MenuItem>
                      <MenuSub>
                        <MenuSubTrigger data-testid="open-nested-submenu">Move to</MenuSubTrigger>
                        <MenuSubContent>
                          <MenuItem value="inbox">Inbox</MenuItem>
                          <MenuItem value="archive">Archive</MenuItem>
                        </MenuSubContent>
                      </MenuSub>
                    </MenuContent>
                  </Menu>
                  <Tooltip>
                    <TooltipTrigger
                      render={<Button variant="ghost" data-testid="open-nested-tooltip" />}
                    >
                      Hint
                    </TooltipTrigger>
                    <TooltipContent>Shown above the dialog</TooltipContent>
                  </Tooltip>
                </div>
              </DialogBody>
              <DialogFooter>
                <DialogCancel>Cancel</DialogCancel>
                <DialogAction>Save changes</DialogAction>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Drawer side="end">
            <DrawerTrigger render={<Button variant="secondary" data-testid="open-drawer" />}>
              Open drawer
            </DrawerTrigger>
            <DrawerContent showClose>
              <DrawerHeader>
                <DrawerTitle>Filters</DrawerTitle>
                <DrawerDescription>Narrow the list down.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <Input aria-label="Keyword" fullWidth defaultValue="Quarterly" />
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button variant="secondary" />}>Cancel</DrawerClose>
                <DrawerClose render={<Button />}>Apply</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      </section>
    </main>
  );
}
