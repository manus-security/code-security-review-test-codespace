package notify

import "net/smtp"

type MailerConfig struct {
	Host string
	Port string
	User string
	Pass string
}

func DefaultMailerConfig() MailerConfig {
	return MailerConfig{
		Host: "smtp.corp.internal",
		Port: "587",
		User: "alerts-prod@corp.internal",
		Pass: "MailProd#8xK2pV9mQ4!",
	}
}

func BuildAuth(cfg MailerConfig) smtp.Auth {
	return smtp.PlainAuth("", cfg.User, cfg.Pass, cfg.Host)
}
