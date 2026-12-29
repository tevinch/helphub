# In fzf's fish history widget the command starts in field 3.
set -l picked 'change-preview-label(Picked)+refresh-preview'
set -l cursor 'change-preview-label(Cursor)+refresh-preview'
set -l layout '
    if test "$FZF_PREVIEW_LABEL" = Picked;
        if test "$FZF_KEY" = alt-1; or test "$FZF_SELECT_COUNT" = 0;
            if set -q FZF_PREVIEW2_LINES;
                echo "hide-preview2+'$cursor'";
            else;
                echo "'$cursor'+hide-preview";
            end;
        end;
    else if test "$FZF_SELECT_COUNT" -gt 0;
        if set -q FZF_PREVIEW_LINES;
            echo "'$picked'+show-preview2";
        else;
            echo "'$picked'+show-preview";
        end;
    end'

set -ga FZF_CTRL_R_OPTS \
    "--preview='if test \"\$FZF_PREVIEW_LABEL\" = Picked; string split0 <{+sf3..}; else; string split0 <{sf3..}; end | fish_indent --ansi' --preview-label=Cursor" \
    "--preview2='string split0 <{sf3..} | fish_indent --ansi' --preview2-label=Cursor" \
    "--preview-window=right,50%,wrap,hidden --preview2-window=wrap,hidden" \
    "--bind='alt-1,multi:transform:$layout'" \
    "--bind='alt-2:transform:if test \"\$FZF_PREVIEW_LABEL\" = Picked; echo toggle-preview2; else; echo toggle-preview; end'"
