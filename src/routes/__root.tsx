import {
  createRootRoute,
  Outlet,
  useLocation,
} from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { Checkout } from '../components/item-shop/checkout'
import { GiftReminder } from '../components/item-shop/gift-reminder'
import { CommandPalette } from '../components/menu/command-palette'
import { MainLayout } from '../layouts/main'

export const Route = createRootRoute({
  component: () => {
    useScrollToTop()

    return (
      <>
        <MainLayout>
          <Outlet />
        </MainLayout>
        <CommandPalette />
        <GiftReminder />
        <Checkout />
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
