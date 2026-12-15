" Run in a fresh, headless Neovim session with VIMTEX pointing to the plugin.
set nocompatible nomodeline completeopt=menuone
let s:dir = expand('<sfile>:p:h')
let s:tmp = tempname()
call mkdir(s:tmp, 'p')
let s:main = s:tmp . '/main.tex'
let g:vimtex_cache_root = s:tmp . '/cache'
let g:vimtex_compiler_enabled = 0
let g:vimtex_view_enabled = 0
let g:vimtex_complete_close_braces = 1
let g:tex_flavor = 'latex'

function! s:insert(keys, expected) abort
  call setline('.', '')
  execute "normal! i" . a:keys . "\<C-X>\<C-O>\<Esc>"
  call assert_equal(a:expected, getline('.'), a:keys)
endfunction

function! s:matches(prefix) abort
  " Leave the cursor on a sentinel after the text to mimic Insert mode.
  call setline('.', '\begin{' . a:prefix . ' ')
  normal! $
  let l:start = ThmtoolsOmni(1, '')
  call assert_equal(7, l:start)
  return map(ThmtoolsOmni(0, a:prefix), {_, item -> item.word})
endfunction

try
  if !filereadable($VIMTEX . '/autoload/vimtex/complete.vim')
    throw 'Set VIMTEX to the directory containing the plugin'
  endif
  let &rtp = $VIMTEX . ',' . &rtp
  filetype plugin on
  let s:sample = readfile(s:dir . '/sample.tex')
  call writefile(s:sample, s:main)
  execute 'edit ' . fnameescape(s:main)
  call assert_equal('vimtex#complete#omnifunc', &l:omnifunc)
  call cursor(12, 1)
  call s:insert('\begin{mycor', '\begin{mycor')
  bwipeout!

  execute 'source ' . fnameescape(s:dir . '/thmtools.vim')
  execute 'edit ' . fnameescape(s:main)
  call assert_equal('ThmtoolsOmni', &l:omnifunc)
  call cursor(12, 1)
  call s:insert('\begin{myth', '\begin{mytheorem}')
  call s:insert('\begin{mydef', '\begin{mydefinition}')
  call s:insert('\begin{mycor', '\begin{mycorollary}')
  call append('.', '')
  normal! j
  call s:insert('\end{myco', '\end{mycorollary}')
  call assert_equal(s:sample[:10], getline(1, 11))
  call assert_equal('\end{document}', getline(14))
  " A bare end keeps the existing VimTeX choices first.
  call setline('.', '\end{ ')
  normal! $
  call assert_equal(5, vimtex#complete#omnifunc(1, ''))
  let s:original = vimtex#complete#omnifunc(0, '')
  call assert_false(empty(s:original))
  call assert_equal(5, ThmtoolsOmni(1, ''))
  let s:combined = ThmtoolsOmni(0, '')
  call assert_equal(s:original, s:combined[:len(s:original)-1])
  call s:insert('\begin{itemiz', '\begin{itemize}')
  call setline('.', '\begin{myth}')
  execute "normal! $i\<C-X>\<C-O>\<Esc>"
  call assert_equal('\begin{mytheorem}', getline('.'))
  let g:vimtex_complete_close_braces = 0
  call s:insert('\begin{myth', '\begin{mytheorem')
  call assert_equal(s:sample, readfile(s:main))
  bwipeout!

  let s:other = s:tmp . '/other.tex'
  let s:defs = s:tmp . '/defs.tex'
  call writefile(['\documentclass{article}', '\usepackage{thmtools}',
        \ '\input{defs}', '\begin{document}', '', '\end{document}'], s:other)
  call writefile(['% \declaretheorem{unused}',
        \ '\declaretheorem{GroupedLemma,GroupedRemark}'], s:defs)
  execute 'edit ' . fnameescape(s:other)
  call cursor(5, 1)
  let g:vimtex_complete_ignore_case = 1
  let g:vimtex_complete_smart_case = 1
  call assert_equal(['GroupedLemma', 'GroupedRemark'], s:matches('grouped'))
  call assert_equal([], s:matches('GRouped'))
  call assert_equal([], s:matches('unused'))
  call assert_equal([], s:matches('mycor'))
  let g:vimtex_complete_ignore_case = 0
  call assert_equal([], s:matches('grouped'))
  sleep 1100m
  call writefile(['\declaretheorem{updatedlemma}'], s:defs)
  call s:insert('\begin{updatedl', '\begin{updatedlemma')
  call assert_equal([], s:matches('Grouped'))
  bwipeout!

  let g:vimtex_complete_enabled = 0
  execute 'edit ' . fnameescape(s:main)
  call assert_notequal('ThmtoolsOmni', &l:omnifunc)
catch
  call assert_report(v:exception . ' at ' . v:throwpoint)
finally
  call delete(s:tmp, 'rf')
endtry
if !empty(v:errors)
  for s:err in v:errors | echom s:err | endfor
  cquit
endif
echom 'VimTeX completion checks passed.'
qall!
