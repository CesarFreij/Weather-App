// CSS Files
import './App.css';

// REACT HOOKS
import { useEffect, useState } from 'react';

// MATERIAL UI COMPONENTS
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// EXTERNAL LIBRARIES
import axios from 'axios';
import moment from 'moment';
import 'moment/min/locales';
import { useTranslation } from 'react-i18next';

moment.locale('ar');

const theme = createTheme({
  typography: {
    fontFamily: ['IBM']
  }
})

function App() {  
  // ========== STATES ========== //
  const { t, i18n } = useTranslation();
  const [timeAndDate, setTimeAndDate] = useState('');
  const [temp, setTemp] = useState({
    temp: null,
    description: '',
    min: null, 
    max: null,
    icon: null,
  });
  const [locale, setLocale] = useState('ar');
  const [isLoading, setIsLoading] = useState(true);

  // ========== EVENT HANDLERS ========== //
  function handleLanguageButton() {
    if(locale === 'ar') {
      i18n.changeLanguage("en");
      moment.locale('en');
      setLocale('en');
    } else if (locale === 'en') {
      i18n.changeLanguage("ar");
      moment.locale('ar');
      setLocale('ar');
    }
    setTimeAndDate(moment().format('MMMM Do YYYY, h:mm:ss a'));
  }

  useEffect(() => {
    i18n.changeLanguage("ar");
    setTimeAndDate(moment().format('MMMM Do YYYY, h:mm:ss a'));
    const controller = new AbortController();

    axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        lat: 36.2166658,
        lon: 37.166666,
        appid: 'fc724bf457f9e1f9b732fd24d93eddb2',
        units: 'metric'
      },
      signal: controller.signal,
    })
    .then(function (response) {
      setIsLoading(false);
      const data = response.data.list;
      const now = new Date();
      const utcPlus3 = new Date(now.getTime() + 3*60*60*1000); // UTC+3
      const todaySyria = utcPlus3.toISOString().split("T")[0];

      const todayForecasts = data.filter(item => item.dt_txt.startsWith(todaySyria));

      const tempsMax = todayForecasts.map(i => i.main.temp_max);
      const tempsMin = todayForecasts.map(i => i.main.temp_min);

      const max = Math.max(...tempsMax);
      const min = Math.min(...tempsMin);
      // console.log(todayForecasts)
      const description = todayForecasts[0].weather[0].description;
      const icon = `https://openweathermap.org/img/wn/${todayForecasts[0].weather[0].icon}@2x.png`;
      const temp = Math.round(response.data.list[0].main.temp);

      setTemp({ temp, description, min, max, icon });
    })
    .catch(function (error) {
      console.log(error);
    });

    return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ========== VARIABLES ========== //
  let direction = locale === 'ar' ? 'rtl' : 'ltr';
  let margin = locale === 'ar' ? {marginRight: '20px'} : {marginLeft: '20px'};

  return (
    <div className="App">
      <ThemeProvider theme={theme}>
        <Container maxWidth="sm"> 
          {/* Page Container */}
          <div dir={direction} style={{
            height: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column',
          }}>
            {/* Card */}
            <div style={{
              color: '#fff',
              background: 'rgb(28 52 91 / 36%)',
              width: '100%',
              boxShadow: '0 11px 1px rgba(0, 0, 0, 0.05)',
              borderRadius: '10px',
              padding: '10px',
            }}>
              {/* Place And Date */}
              <div className='header' dir={direction} style={{
                display: 'flex',
                justifyContent: 'start',
                alignItems: 'end'
              }}>
                <Typography variant="h2" gutterBottom className='margin' style={margin}>
                  {t('Aleppo')}
                </Typography>
                <Typography variant="h5" gutterBottom className='margin' style={margin}>
                  {timeAndDate}
                </Typography>
              </div>
              {/*== Place And Date ==*/}
              <hr/>
              {/* Weather And Details */}
              <div dir={direction} style={{
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <div className='container' dir={direction}>
                  <div style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between'
                    }}>
                    {isLoading ? <CircularProgress style={{color: 'white'}}/> : ''}
                    <Typography variant="h1" gutterBottom style={{marginBottom: '10px'}}>
                      {temp.temp}
                    </Typography>
                    {/* Image */}
                    {/* eslint-disable-next-line jsx-a11y/alt-text */}
                    <img src={temp.icon}/>
                    {/*== Image ==*/}
                  </div>
                    <Typography variant="h6" gutterBottom>
                      {t(temp.description)}
                    </Typography>
                    <div style={{display: 'flex'}}>
                      <div>{t('min')}: {Math.round(temp.min)}</div>
                      <div style={{margin: '0 20px'}}>|</div>
                      <div>{t('max')}: {Math.round(temp.max)}</div>
                    </div>
                  </div>
                <img className='cloudIcon' src='../imgs/images.png' alt='Aleppo' style={{width: '200px', height: '200px'}}/>
              </div>
              {/*== Weather And Details ==*/}
            </div>
            {/*== Card ==*/}
            {/* Translation Button */}
            <div style={{
                marginTop: '20px',
                width: '100%',
                display: 'flex',
                justifyContent: 'end'
            }}>
              <Button variant="text" style={{color: '#fff'}} onClick={handleLanguageButton}>
                {locale === 'ar' ? 'إنكليزي' : 'Arabic'}
              </Button>
            </div>
            {/*== Translation Button ==*/}
          </div>
          {/*== Page Container ==*/}
        </Container>
      </ThemeProvider>
    </div>
  );
}

export default App;
