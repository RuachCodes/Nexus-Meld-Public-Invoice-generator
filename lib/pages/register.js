module.exports=(field,register,reset,next)=>`  ${register?field('firstName','First name','Your first name','autocomplete="given-name" maxlength="50"')+
    field('username','Username','e.g. ada_works','autocomplete="nickname" autocapitalize="none" spellcheck="false" minlength="3" maxlength="24" aria-describedby="handleHelp"')+
    '<small id="handleHelp">3–24 letters, numbers or underscores</small>':''}
  ${field('email','Email','you@example.com','autocomplete="username" maxlength="254"')}
  ${reset?'':field('password','Password',register?'At least 12 characters':'Enter your password',register?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')}
  ${register?field('confirm','Confirm password','Repeat your password','autocomplete="new-password"'):reset?'':`<div class="row"><label class="remember"><input type="checkbox" id="remember" name="remember">Remember me</label><a class="forgot" href="/?action=reset&amp;next=${next}">Forgot password?</a></div>`}
`;
