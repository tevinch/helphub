" Source this file before opening your first TeX buffer.
augroup ThmtoolsOmni
  autocmd!
  autocmd User VimtexEventInitPost call s:attach()
augroup END

function! s:attach() abort
  if &l:omnifunc ==# 'vimtex#complete#omnifunc'
        \ && get(g:, 'vimtex_complete_enabled', 0)
    setlocal omnifunc=ThmtoolsOmni
  endif
endfunction

function! s:names() abort
  let l:lines = []
  for l:line in vimtex#parser#tex(b:vimtex.tex, {'detailed': 0})
    let l:line = substitute(l:line, '\\\@<!%.*$', '', '')
    if l:line =~# '\\begin\s*{document}'
      break
    endif
    call add(l:lines, l:line)
  endfor

  let l:text = join(l:lines, "\n")
  let l:pat = '\v%(^|\n)\s*\\declaretheorem\_s*%(\[[^]]*\]\_s*)?'
        \ . '\{\zs[^{}]+\ze\}'
  let l:pos = 0
  let l:names = []
  while 1
    let [l:group, l:start, l:end] = matchstrpos(l:text, l:pat, l:pos)
    if l:start < 0 | break | endif
    for l:part in split(l:group, ',')
      let l:name = trim(l:part)
      if l:name =~# '^[a-zA-Z][a-zA-Z0-9:*_-]*$'
        call add(l:names, l:name)
      endif
    endfor
    let l:pos = l:end
  endwhile
  return l:names
endfunction

function! ThmtoolsOmni(findstart, base) abort
  let l:items = vimtex#complete#omnifunc(a:findstart, a:base)
  if a:findstart || !get(g:, 'vimtex_complete_enabled', 0)
    return l:items
  endif

  let l:before = strpart(getline('.'), 0, col('.') - 1)
  if l:before !~# '\v\\%(begin|end)\s*\{[a-zA-Z0-9:*_-]*$'
    return l:items
  endif
  " Preserve VimTeX's matching end when an environment is open.
  if get(get(l:items, 0, {}), 'kind', '') ==# '[env: matching]'
    return l:items
  endif

  let l:fold = g:vimtex_complete_ignore_case
        \ && (!g:vimtex_complete_smart_case || a:base !~# '\u')
  let l:prefix = l:fold ? tolower(a:base) : a:base
  let l:close = g:vimtex_complete_close_braces
        \ && strpart(getline('.'), col('.') - 1) !~# '^\s*[,}]'
  let l:seen = map(copy(l:items), {_, item -> item.word})
  for l:name in s:names()
    if stridx(l:fold ? tolower(l:name) : l:name, l:prefix) != 0
      continue
    endif
    let l:word = l:name . (l:close ? '}' : '')
    if index(l:seen, l:word) < 0
      call add(l:seen, l:word)
      call add(l:items, {'word': l:word, 'abbr': l:name,
            \ 'kind': '[thmtools]', 'icase': l:fold})
    endif
  endfor
  return l:items
endfunction
