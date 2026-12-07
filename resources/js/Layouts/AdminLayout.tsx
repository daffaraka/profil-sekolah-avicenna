import React, { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { pushToast, setMobileDrawerOpen, toggleSidebarCollapsed } from '@/store/uiSlice';
import { syncUnitContext } from '@/store/unitContextSlice';
import type { SharedInertiaProps } from '@/types/school';
import AdminSidebar from './components/AdminSidebar';
import AdminHeader from './components/AdminHeader';
import MobileBottomNav from './components/MobileBottomNav';
import ToastContainer from '@/components/overlays/ToastContainer';

interface AdminLayoutProps {
    children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const dispatch = useAppDispatch();
    const { sidebarCollapsed, mobileDrawerOpen, darkMode } = useAppSelector((state) => state.ui);
    const { props } = usePage<SharedInertiaProps>();

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
    }, [darkMode]);

    useEffect(() => {
        dispatch(
            syncUnitContext({
                id: props.activeUnit?.id ?? null,
                code: props.activeUnit?.code ?? null,
            })
        );
    }, [dispatch, props.activeUnit?.id, props.activeUnit?.code]);

    useEffect(() => {
        if (props.flash?.success) {
            dispatch(pushToast({ variant: 'success', message: props.flash.success }));
        }
        if (props.flash?.error) {
            dispatch(pushToast({ variant: 'error', message: props.flash.error }));
        }
        if (props.flash?.warning) {
            dispatch(pushToast({ variant: 'warning', message: props.flash.warning }));
        }
    }, [dispatch, props.flash?.success, props.flash?.error, props.flash?.warning]);

    return (
        <div className="min-h-screen flex bg-slate-100 dark:bg-surface-900 text-slate-800 dark:text-slate-100 transition-colors">
            <AdminSidebar
                collapsed={sidebarCollapsed}
                mobileOpen={mobileDrawerOpen}
                onCloseMobile={() => dispatch(setMobileDrawerOpen(false))}
                onToggleCollapse={() => dispatch(toggleSidebarCollapsed())}
            />

            <div className="flex-1 min-w-0 flex flex-col">
                <AdminHeader />

                <main className="flex-1 min-w-0 w-full p-3 sm:p-5 md:p-6 xl:px-8 2xl:px-10 pb-20 lg:pb-8">
                    <div className="w-full max-w-[1680px] 2xl:max-w-[1920px] mx-auto space-y-6">
                        {children}
                    </div>
                </main>
            </div>

            <MobileBottomNav />
            <ToastContainer />
        </div>
    );
}
