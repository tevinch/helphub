import React, { Children, Fragment, cloneElement, isValidElement, useMemo } from 'react'
import {
  BlockColorsItem,
  ComponentsContext,
  DragHandleMenu,
  SideMenu,
  SideMenuController,
  useComponentsContext
} from '@blocknote/react'

export function withoutColors(children) {
  return Children.map(children, item => {
    if (!isValidElement(item)) return item
    if (item.type === BlockColorsItem) return null
    if (item.type === Fragment) {
      return cloneElement(item, {}, withoutColors(item.props.children))
    }
    return item
  })
}

function FilteredMenu() {
  const base = useComponentsContext()
  const components = useMemo(() => {
    const { Dropdown } = base.Generic.Menu
    function MenuItems({ children, ...props }) {
      return (
        <ComponentsContext.Provider value={base}>
          <Dropdown {...props}>{withoutColors(children)}</Dropdown>
        </ComponentsContext.Provider>
      )
    }
    return {
      ...base,
      Generic: { ...base.Generic, Menu: { ...base.Generic.Menu, Dropdown: MenuItems } }
    }
  }, [base])

  return (
    <ComponentsContext.Provider value={components}>
      <DragHandleMenu />
    </ComponentsContext.Provider>
  )
}

function FilteredSideMenu(props) {
  return <SideMenu {...props} dragHandleMenu={FilteredMenu} />
}

export function ConfiguredSideMenu({ showColors = false }) {
  return <SideMenuController sideMenu={showColors ? SideMenu : FilteredSideMenu} />
}
