<script>
  import { Calendar, RangeCalendar } from 'bits-ui'
  import { CalendarDate } from '@internationalized/date'
  let day = $state()
  let period = $state()
  let locale = $state('en-GB')
  const placeholder = new CalendarDate(2026, 11, 10)
  const isDateDisabled = date => date.day === 9
</script>

<label><input type="checkbox" onchange={e => locale = e.target.checked ? 'en-US' : 'en-GB'}> Use US messages</label>
{#snippet monthGrid(Parts, months, weekdays)}
  {#each months as month}
    <Parts.Grid>
      <Parts.GridHead>
        <Parts.GridRow>
          {#each weekdays as weekday}<Parts.HeadCell>{weekday}</Parts.HeadCell>{/each}
        </Parts.GridRow>
      </Parts.GridHead>
      <Parts.GridBody>
        {#each month.weeks as week}
          <Parts.GridRow>
            {#each week as date}
              <Parts.Cell {date} month={month.value}>
                <Parts.Day data-test={date.toString()}>{date.day}</Parts.Day>
              </Parts.Cell>
            {/each}
          </Parts.GridRow>
        {/each}
      </Parts.GridBody>
    </Parts.Grid>
  {/each}
{/snippet}

<section id="single">
  <h2>One day</h2>
  <Calendar.Root type="single" {locale} {placeholder} {isDateDisabled} bind:value={day}>
    {#snippet children({ months, weekdays })}
      <Calendar.Heading />
      {@render monthGrid(Calendar, months, weekdays)}
    {/snippet}
  </Calendar.Root>
  <span class="value">{day?.toString() ?? '-'}</span>
</section>
<section id="range">
  <h2>Date range</h2>
  <RangeCalendar.Root {locale} {placeholder} {isDateDisabled} bind:value={period}>
    {#snippet children({ months, weekdays })}
      <RangeCalendar.Heading />
      {@render monthGrid(RangeCalendar, months, weekdays)}
    {/snippet}
  </RangeCalendar.Root>
  <span class="value">{period?.start?.toString() ?? '-'} / {period?.end?.toString() ?? '-'}</span>
</section>

<style>
  :global([data-test]) { text-align: center; padding: 4px; cursor: pointer }
  :global([data-disabled]) { color: gray; cursor: default }
  :global([data-selected]) { background: navy; color: white }
</style>
