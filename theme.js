(() => {
    const root = document.documentElement;
    const storageKey = 'moneylog-theme';
    const charts = new Map();
    let preference = 'light';
    try {
        const saved = localStorage.getItem(storageKey);
        if (saved === 'light' || saved === 'dark') preference = saved;
    } catch {
        // The current selection still applies when storage is unavailable.
    }

    function chartColors(option) {
        const dark = root.dataset.theme === 'dark';
        const text = dark ? '#e5ebf5' : '#333333';
        const surface = dark ? '#202936' : '#ffffff';
        const border = dark ? '#415066' : '#dedee2';
        const axis = {
            axisLabel: { color: text },
            nameTextStyle: { color: text },
            axisLine: { lineStyle: { color: border } },
            splitLine: { lineStyle: { color: border } }
        };
        return {
            darkMode: dark,
            textStyle: { color: text },
            tooltip: { backgroundColor: surface, borderColor: border, textStyle: { color: text } },
            ...(option.legend ? {
                legend: { textStyle: { color: text }, pageIconColor: text, pageIconInactiveColor: border }
            } : {}),
            ...(option.xAxis ? { xAxis: axis } : {}),
            ...(option.yAxis ? { yAxis: axis } : {})
        };
    }

    function apply() {
        const dark = preference === 'dark';
        root.dataset.theme = dark ? 'dark' : 'light';
        document.querySelector('meta[name="theme-color"]').content = dark ? '#151b24' : '#333333';
        window.MoneyLogAndroid?.setDarkTheme?.(dark);
        for (const [element, { chart, option }] of charts) {
            if (chart.isDisposed()) charts.delete(element);
            else chart.setOption(chartColors(option));
        }
    }

    window.MoneyLogTheme = {
        setChartOption(chart, option, settings) {
            const components = {
                legend: Boolean(option.legend),
                xAxis: Boolean(option.xAxis),
                yAxis: Boolean(option.yAxis)
            };
            charts.set(chart.getDom(), { chart, option: components });
            chart.setOption(window.echarts.util.merge(option, chartColors(components), true), settings);
        }
    };

    apply();
    document.addEventListener('DOMContentLoaded', () => {
        const themeSwitch = document.getElementById('appearance-theme');
        themeSwitch.querySelector(`input[value="${preference}"]`).checked = true;
        themeSwitch.addEventListener('change', event => {
            preference = event.target.value;
            try {
                localStorage.setItem(storageKey, preference);
            } catch {
                // The current selection still applies when storage is unavailable.
            }
            apply();
        });
    });
})();
