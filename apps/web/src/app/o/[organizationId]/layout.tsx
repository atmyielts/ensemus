import { listTableNames } from '@ensemus/application/custom-objects';
import { listMyConversations } from '@ensemus/application/personal-assistant';
import { isRole } from '@ensemus/domain/policy';
import { ChatList, MenuStart } from '@/components/chat-list';
import { NavigationAreas } from '@/components/area-tabs';
import { ClientWords } from '@/components/client-words';
import { BrandIdentity, BrandMark } from '@/components/brand-identity';
import { OrganizationSwitcher } from '@/components/organization-switcher';
import { LiveWorkspace } from '@/components/live-workspace';
import { getWorkspaceFollowState } from '@ensemus/application/live';
import { getOrganization, hasOtherAccessibleOrganization } from '@ensemus/database';
import { LogOutIcon } from 'lucide-react';
import Link from 'next/link';
import type { Viewport } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { SIDEBAR_COOKIE_NAME } from '@/lib/workspace-preferences';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DraftScope } from '@/components/kept-field';
import {
  MainNav,
  MobileWorkspaceNavigation,
  NavigationPendingRegion,
  SidebarToggle,
  WorkspaceContext,
} from '@/components/main-nav';
import { MobileWorkspaceMenu } from '@/components/mobile-workspace-menu';
import { workspaceNavigation } from '@/components/navigation-model';
import { WorkspaceSearch } from '@/components/workspace-search';
import { say, translateNavigation } from '@/lib/i18n';
import { getText } from '@/server/language';
import { SubmitButton } from '@/components/submit-button';
import { signOutAction } from '@/server/actions';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireAccountTenant } from '@/server/tenant';

export const viewport: Viewport = { viewportFit: 'cover' };

/** The latest ones. The list scrolls by itself, and leads to all of them. */
const RECENT_CHATS = 20;
/** As many tables as leave room for the rest of the menu. The heading leads to all of them. */
const MENU_TABLES = 8;

/**
 * A list the menu can do without. When it cannot be read, the menu is shorter and every page still opens: the page
 * the list belongs to is the one that says something went wrong.
 */
const orNothing = <T,>(list: Promise<readonly T[]>): Promise<readonly T[]> =>
  list.catch((error: unknown) => {
    console.error(error);
    return [];
  });

export default async function OrganizationLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  // Around the account pages too, which a suspended tenant keeps, so the pages inside make the core check.
  const { actor, context, database } = await requireAccountTenant(organizationId);
  const member = isRole(context.role);
  const [organization, live, hasOtherWorkspace, cookieStore, recent, tables] = await Promise.all([
    getOrganization(database, context),
    getWorkspaceFollowState(database, context),
    hasOtherAccessibleOrganization(database, actor.userId, organizationId),
    cookies(),
    member ? orNothing(listMyConversations(database, context, RECENT_CHATS + 1)) : [],
    member ? orNothing(listTableNames(database, context, MENU_TABLES)) : [],
  ]);
  if (!organization) notFound();
  const base = `/o/${organizationId}`;
  // Everybody starts in a conversation. Home, and the rest, are one press away.
  const start = member ? `${base}/assistant` : base;
  const t = await getText();
  const { language } = t;
  const navigation = translateNavigation(
    workspaceNavigation({
      base,
      role: context.role,
      unread: live.unread,
      pending: live.waiting,
      hidden: hiddenAreas(),
      tables,
    }),
    t,
  );
  const latest = recent.slice(0, RECENT_CHATS).map(({ workUnitId, title, lastMessageAt }) => ({
    id: workUnitId,
    title,
    at: lastMessageAt.toISOString(),
  }));
  const chats = member && (
    <ChatList
      base={base}
      chats={latest}
      now={new Date().toISOString()}
      more={recent.length > RECENT_CHATS}
    />
  );
  const workspaceSwitcher = hasOtherWorkspace && <OrganizationSwitcher current={organizationId} />;
  const account = (
    <div className="sidebar-end">
      <Link
        className="account-profile"
        href={`${base}/security`}
        title={say(language, 'Your account security')}
      >
        <Avatar className="account-avatar rounded-md" aria-hidden="true">
          <AvatarFallback className="rounded-md font-mono text-xs">
            {Array.from(actor.name)[0]?.toUpperCase() ?? 'E'}
          </AvatarFallback>
        </Avatar>
        <span className="account-details">
          <span className="account-name">{actor.name}</span>
          <span className="account-email" title={actor.email}>
            {actor.email}
          </span>
        </span>
      </Link>
      <form action={signOutAction}>
        <SubmitButton
          className="quiet account-sign-out"
          label={say(language, 'Sign out')}
          title={say(language, 'Sign out')}
          working={say(language, 'Signing out')}
        >
          <LogOutIcon aria-hidden="true" />
        </SubmitButton>
      </form>
    </div>
  );

  return (
    <SidebarProvider
      className="block"
      defaultOpen={cookieStore.get(SIDEBAR_COOKIE_NAME)?.value !== 'false'}
      keyboardShortcut={false}
    >
      <ClientWords t={t} areas={['shell']}>
        <LiveWorkspace url={`/api/v1/organizations/${organizationId}/events`} initial={live}>
          <NavigationPendingRegion>
            <NavigationAreas groups={navigation}>
              <WorkspaceSearch base={base} groups={navigation} chats={latest}>
                <div className="shell">
                  <a className="skip" href="#main">
                    {say(language, 'Skip to content')}
                  </a>
                  <aside
                    className="sidebar"
                    id="workspace-sidebar"
                    aria-label={t('Workspace sidebar')}
                  >
                    <div className="sidebar-inner">
                      <div className="workspace-brand">
                        <Link className="workspace-identity" href={start}>
                          <BrandMark />
                          <span className="workspace-name" title={organization.name}>
                            {organization.name}
                          </span>
                        </Link>
                        {workspaceSwitcher}
                        <SidebarToggle />
                      </div>
                      {member && <MenuStart base={base} />}
                      {/* The menu keeps its place, and only the conversations under it scroll. On a short window the
                      menu scrolls too, so both keep a height they can be used at. */}
                      <div className="desktop-navigation flex-[0_1_auto]!">
                        <MainNav groups={navigation} label={t('Main')} />
                      </div>
                      <div className="-me-1 min-h-0 flex-1 overflow-y-auto overscroll-contain pe-1 [scrollbar-width:thin] has-[section]:min-h-32">
                        {chats}
                      </div>
                      {account}
                    </div>
                  </aside>
                  <div className="content">
                    <WorkspaceContext
                      groups={navigation}
                      organizationName={organization.name}
                      base={base}
                      start={start}
                    />
                    {/* On a phone the open menu covers the page, so nothing under it stays reachable. */}
                    <main
                      id="main"
                      tabIndex={0}
                      className="max-[28rem]:[.content:has(.mobile-navigation[open])_&]:invisible"
                    >
                      <DraftScope account={actor.userId}>{children}</DraftScope>
                    </main>
                    <MobileWorkspaceNavigation groups={navigation}>
                      <MobileWorkspaceMenu>
                        <div className="mobile-navigation-brand">
                          <Link className="brand" href={start}>
                            <BrandIdentity />
                          </Link>
                          {workspaceSwitcher}
                        </div>
                        <div className="mobile-navigation-scroll grid content-start gap-4">
                          {member && <MenuStart base={base} />}
                          <MainNav groups={navigation} label={t('Mobile main')} />
                          {chats}
                        </div>
                        {account}
                      </MobileWorkspaceMenu>
                    </MobileWorkspaceNavigation>
                  </div>
                </div>
              </WorkspaceSearch>
            </NavigationAreas>
          </NavigationPendingRegion>
        </LiveWorkspace>
      </ClientWords>
    </SidebarProvider>
  );
}
