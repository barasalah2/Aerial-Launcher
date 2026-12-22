import {
  createRootRoute,
  Outlet,
  useLocation,
} from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { GiftReminder } from '../components/gift-reminder'
import { MainLayout } from '../layouts/main'

export const Route = createRootRoute({
  component: () => {
    useScrollToTop()

    return (
      <>
        <MainLayout>
          <Outlet />
        </MainLayout>
        <GiftReminder />
      </>
    )
  },
})

function useScrollToTop() {
  const $main = useRef<HTMLElement | null>(null)
  const pathname = useLocation({
    select: (location) => location.pathname,
  })

  useEffect(() => {
    if (!$main.current) {
      $main.current = document.querySelector('.main-wrapper-content')
    }

    $main.current?.scroll({
      behavior: 'instant',
      top: 0,
    })
  }, [pathname])
}
