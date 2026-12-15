import { useRef, useState, type SubmitEvent } from "react"
import { createRoot } from "react-dom/client"
import {
  createBrowserRouter, Form, useActionData, useFetcher, useFormAction, useSubmit,
  type ActionFunctionArgs,
} from "react-router"
import { RouterProvider } from "react-router/dom"

function EditForm({ mode }: { mode: "route" | "fetcher" | "dialog" }) {
  const submit = useSubmit()
  const action = useFormAction()
  const fetcher = useFetcher<typeof save>()
  const routeData = useActionData<typeof save>()

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    if (event.defaultPrevented) return
    const form = event.currentTarget
    const button = event.nativeEvent.submitter
    const method = button?.getAttribute("formmethod") ?? form.method
    if (method.toLowerCase() === "dialog") return

    event.preventDefault()
    const target = button instanceof HTMLButtonElement || button instanceof HTMLInputElement
      ? button : form
    if (mode === "fetcher") void fetcher.submit(target)
    else void submit(target)
  }

  const fields = <>
    <label>Name <input required name="username" /></label>
    <button type="submit" formMethod={mode === "dialog" ? "post" : undefined} name="intent" value="save">Save</button>
    <button type="submit" formMethod="dialog" formNoValidate value="cancel">Cancel</button>
    {mode === "dialog" && <button type="submit" formNoValidate value="back">Back</button>}
    <p role="status">{mode === "fetcher" ? fetcher.data : routeData}</p>
  </>

  if (mode === "dialog")
    return <form method="dialog" action={action} onSubmit={onSubmit}>{fields}</form>
  const PostForm = mode === "fetcher" ? fetcher.Form : Form
  return <PostForm method="post" reloadDocument onSubmit={onSubmit}>{fields}</PostForm>
}

function Page() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [result, setResult] = useState("")
  const [mode, setMode] = useState<"route" | "fetcher" | "dialog">("route")
  return <main>
    <h1>Edit a name</h1>
    <p>Save sends the fields to the route. Cancel closes the dialog even if the name is empty.</p>
    {(["route", "fetcher", "dialog"] as const).map(option =>
      <button key={option} onClick={() => {
        setMode(option)
        setResult("")
        dialog.current!.returnValue = ""
        dialog.current!.showModal()
      }}>Open {option}</button>
    )}
    <dialog aria-label="Edit name" ref={dialog} onClose={e => setResult(e.currentTarget.returnValue)}>
      <EditForm key={mode} mode={mode} />
    </dialog>
    <p>Dialog result: <output>{result}</output></p>
  </main>
}

let saves = 0
async function save({ request }: ActionFunctionArgs) {
  const data = await request.formData()
  return [++saves, request.method, new URL(request.url).pathname,
          data.get("username"), data.get("intent")].join(" · ")
}

const directory = new URL(".", location.href).pathname
const router = createBrowserRouter([
  { path: "*", Component: Page, action: save },
], { basename: directory })

createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />)
