import React, { useState } from 'react';
import { App as AntdApp } from 'antd';
import { Button } from '@euler-ui/nova/button';
import { Avatar, AvatarFallback } from '@euler-ui/nova/avatar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@euler-ui/nova/card';
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@euler-ui/nova/field';
import { Input } from '@euler-ui/nova/input';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@euler-ui/nova/alert-dialog';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel } from '@euler-ui/nova/dropdown-menu';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@euler-ui/nova/collapsible';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from '@euler-ui/nova/breadcrumb';
import { Skeleton } from '@euler-ui/nova/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@euler-ui/luma/alert';
import { Input as LumaInput } from '@euler-ui/luma/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@euler-ui/luma/input-otp';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from '@euler-ui/luma/select';
import { DataTable, InfoDescriptions } from '@euler-ui/console-kit/components';

export default function Gallery() {
  const [selected, setSelected] = useState('a');
  const [action, setAction] = useState('Unselected');
  return <section id="full-gallery" style={{ padding: 24, paddingLeft: 280 }}>
    <h2>Full Component Suite Regression</h2>
    <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Components</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
    <Card style={{ maxWidth: 480 }}>
      <CardHeader><CardTitle>Card Title</CardTitle><CardDescription>Automatic styles and full composition</CardDescription></CardHeader>
      <CardContent>
        <Avatar><AvatarFallback>EU</AvatarFallback></Avatar>
        <FieldGroup><Field><FieldLabel htmlFor="gallery-input">Name</FieldLabel><Input id="gallery-input" /><FieldDescription>Field description</FieldDescription></Field></FieldGroup>
        <LumaInput id="luma-nested-input" defaultValue="Luma input nested inside Nova card" />
        <Field data-invalid><FieldError>Validation error</FieldError></Field>
        <Skeleton style={{ width: 100, height: 20 }} />
      </CardContent>
      <CardFooter><Button id="lazy-override-button" className="consumer-preloaded-utility">Save</Button></CardFooter>
    </Card>
    <div style={{ display: 'flex', gap: 8, paddingTop: 16 }}>
      {['xs', 'sm', 'default', 'lg', 'icon-xs', 'icon-sm', 'icon', 'icon-lg'].map((size) => <Button key={size} data-test-size={size} size={size}>{size.includes('icon') ? '+' : size}</Button>)}
    </div>
    <Alert><AlertTitle>Luma Alert</AlertTitle><AlertDescription>Precompiled CSS</AlertDescription></Alert>
    <label htmlFor="gallery-otp">Verification Code</label>
    <InputOTP id="gallery-otp" maxLength={6}><InputOTPGroup>{Array.from({ length: 6 }, (_, i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup></InputOTP>
    <Select value={selected} onValueChange={setSelected} items={[{ value: 'a', label: 'Option A' }, { value: 'b', label: 'Option B' }]}>
      <SelectTrigger id="gallery-select"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}><SelectGroup><SelectItem value="a">Option A</SelectItem><SelectItem value="b">Option B</SelectItem></SelectGroup></SelectContent>
    </Select>
    <DropdownMenu><DropdownMenuTrigger render={<Button id="gallery-menu" />}>Menu</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuGroup><DropdownMenuLabel>Actions</DropdownMenuLabel><DropdownMenuItem onClick={() => setAction('Selected')}>Run Action</DropdownMenuItem></DropdownMenuGroup></DropdownMenuContent></DropdownMenu>
    <span id="gallery-action">{action}</span>
    <Collapsible><CollapsibleTrigger render={<Button id="gallery-collapse" />}>Expand Content</CollapsibleTrigger><CollapsibleContent>Expanded body content</CollapsibleContent></Collapsible>
    <AlertDialog><AlertDialogTrigger render={<Button id="gallery-dialog" />}>Confirm Dialog</AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirm Action</AlertDialogTitle><AlertDialogDescription>Verify dialog portal and close behavior</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel Action</AlertDialogCancel><AlertDialogAction>Confirm</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <AntdApp><DataTable rowKey="id" columns={[{ title: 'Name', dataIndex: 'name' }]} dataSource={[{ id: '1', name: 'Alpha' }]} pagination={false} /></AntdApp>
  </section>;
}
